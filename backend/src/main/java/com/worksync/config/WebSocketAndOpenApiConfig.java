package com.worksync.config;

import com.worksync.security.JwtTokenProvider;
import com.worksync.service.TenantGuardService;
import io.jsonwebtoken.Claims;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;
import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;

import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Configuration
@EnableWebSocketMessageBroker
public class WebSocketAndOpenApiConfig implements WebSocketMessageBrokerConfigurer {
    private static final Pattern WORKSPACE_TOPIC_PATTERN = Pattern.compile("^/topic/workspace/(\\d+)/.*");

    private final JwtTokenProvider jwtTokenProvider;
    private final TenantGuardService tenantGuardService;
    private final String corsOrigins;

    public WebSocketAndOpenApiConfig(JwtTokenProvider jwtTokenProvider,
                                     TenantGuardService tenantGuardService,
                                     @Value("${worksync.cors-origins:http://localhost:5191}") String corsOrigins) {
        this.jwtTokenProvider = jwtTokenProvider;
        this.tenantGuardService = tenantGuardService;
        this.corsOrigins = corsOrigins;
    }

    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {
        registry.enableSimpleBroker("/topic", "/queue");
        registry.setApplicationDestinationPrefixes("/app");
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        registry.addEndpoint("/ws-worksync").setAllowedOrigins(corsOrigins.split(",")).withSockJS();
        registry.addEndpoint("/ws-worksync").setAllowedOrigins(corsOrigins.split(","));
    }

    @Override
    public void configureClientInboundChannel(ChannelRegistration registration) {
        registration.interceptors(new ChannelInterceptor() {
            @Override
            public Message<?> preSend(Message<?> message, MessageChannel channel) {
                StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
                if (accessor == null) return message;

                if (StompCommand.CONNECT.equals(accessor.getCommand())) {
                    String authHeader = accessor.getFirstNativeHeader("Authorization");
                    if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                        throw new IllegalArgumentException("Missing WebSocket JWT authorization header.");
                    }
                    Claims claims = jwtTokenProvider.parseClaims(authHeader.substring(7));
                    accessor.setUser(new UsernamePasswordAuthenticationToken(claims.getSubject(), null, List.of()));
                } else if (StompCommand.SUBSCRIBE.equals(accessor.getCommand())) {
                    String dest = accessor.getDestination();
                    if (dest != null) {
                        Matcher m = WORKSPACE_TOPIC_PATTERN.matcher(dest);
                        if (m.matches()) {
                            if (accessor.getUser() == null) {
                                throw new IllegalArgumentException("Unauthenticated WebSocket subscription rejected.");
                            }
                            Long workspaceId = Long.parseLong(m.group(1));
                            tenantGuardService.requireMember(accessor.getUser().getName(), workspaceId);
                        }
                    }
                }
                return message;
            }
        });
    }

    @Bean
    public OpenAPI workSyncOpenApi() {
        return new OpenAPI()
            .info(new Info().title("WORKSYNC Multi-Tenant Remote Collaboration API").version("1.0.0"))
            .addSecurityItem(new SecurityRequirement().addList("bearerAuth"))
            .components(new Components().addSecuritySchemes("bearerAuth",
                new SecurityScheme().type(SecurityScheme.Type.HTTP).scheme("bearer").bearerFormat("JWT")));
    }
}
