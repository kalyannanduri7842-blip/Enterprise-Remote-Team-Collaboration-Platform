package com.worksync;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class WorkSyncMultiTenantIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;

    private JsonNode login(String email) throws Exception {
        MvcResult res = mockMvc.perform(post("/api/v1/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"" + email + "\",\"password\":\"WorkSync@1234\"}"))
            .andExpect(status().isOk())
            .andReturn();
        return objectMapper.readTree(res.getResponse().getContentAsString()).get("data");
    }

    @Test
    void enforcesStrictTenantIsolationAndReadOnlyViewerGuards() throws Exception {
        JsonNode devAuth = login("dev@worksync.demo");
        String devToken = devAuth.get("accessToken").asText();
        long novaWsId = devAuth.get("user").get("workspaces").get(0).get("workspaceId").asLong();

        // dev belongs ONLY to NovaCloud; accessing Workspace #2 (Apex FinTech Core) must return 403 Forbidden
        long otherWsId = novaWsId + 1;
        mockMvc.perform(get("/api/v1/workspaces/" + otherWsId + "/projects")
                .header("Authorization", "Bearer " + devToken))
            .andExpect(status().isForbidden())
            .andExpect(jsonPath("$.message", containsString("Tenant isolation")));

        // VIEWER can read projects/tasks in NovaCloud, but cannot create or move tasks -> 403 Forbidden
        String viewerToken = login("viewer@worksync.demo").get("accessToken").asText();
        mockMvc.perform(get("/api/v1/workspaces/" + novaWsId + "/projects")
                .header("Authorization", "Bearer " + viewerToken))
            .andExpect(status().isOk());

        mockMvc.perform(post("/api/v1/workspaces/" + novaWsId + "/tasks")
                .header("Authorization", "Bearer " + viewerToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"projectId\":1,\"title\":\"Viewer Should Be Blocked\"}"))
            .andExpect(status().isForbidden());
    }

    @Test
    void optimisticKanbanMoveDetectsStaleVersionAndMentionsCreateNotifications() throws Exception {
        JsonNode devAuth = login("dev@worksync.demo");
        String devToken = devAuth.get("accessToken").asText();
        long wsId = devAuth.get("user").get("workspaces").get(0).get("workspaceId").asLong();

        // Fetch projects & tasks in NovaCloud
        MvcResult projRes = mockMvc.perform(get("/api/v1/workspaces/" + wsId + "/projects")
                .header("Authorization", "Bearer " + devToken))
            .andExpect(status().isOk())
            .andReturn();
        long projectId = objectMapper.readTree(projRes.getResponse().getContentAsString()).get("data").get(0).get("id").asLong();

        MvcResult createdRes = mockMvc.perform(post("/api/v1/workspaces/" + wsId + "/tasks")
                .header("Authorization", "Bearer " + devToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"projectId\":" + projectId + ",\"title\":\"Concurrent Kanban Lock Test\",\"storyPoints\":5}"))
            .andExpect(status().isCreated())
            .andReturn();
        JsonNode created = objectMapper.readTree(createdRes.getResponse().getContentAsString()).get("data");
        long taskId = created.get("id").asLong();
        long initialVersion = created.get("version").asLong();

        // Valid move increments @Version cleanly
        mockMvc.perform(patch("/api/v1/workspaces/" + wsId + "/tasks/" + taskId + "/move")
                .header("Authorization", "Bearer " + devToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"status\":\"IN_PROGRESS\",\"expectedVersion\":" + initialVersion + "}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.status").value("IN_PROGRESS"))
            .andExpect(jsonPath("$.data.version").value(initialVersion + 1));

        // Stale version move must fail with 409 Conflict so UI rolls back!
        mockMvc.perform(patch("/api/v1/workspaces/" + wsId + "/tasks/" + taskId + "/move")
                .header("Authorization", "Bearer " + devToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"status\":\"DONE\",\"expectedVersion\":" + initialVersion + "}"))
            .andExpect(status().isConflict())
            .andExpect(jsonPath("$.message", containsString("Optimistic lock conflict")));

        // Comment with @owner triggers notification
        mockMvc.perform(post("/api/v1/workspaces/" + wsId + "/tasks/" + taskId + "/comments")
                .header("Authorization", "Bearer " + devToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"body\":\"@owner please review optimistic sync fix.\"}"))
            .andExpect(status().isCreated());

        String ownerToken = login("owner@worksync.demo").get("accessToken").asText();
        mockMvc.perform(get("/api/v1/workspaces/" + wsId + "/notifications")
                .header("Authorization", "Bearer " + ownerToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data[0].type").value("MENTION"));
    }
}
