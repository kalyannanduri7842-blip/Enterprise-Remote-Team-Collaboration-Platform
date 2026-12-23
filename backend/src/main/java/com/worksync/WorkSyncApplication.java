package com.worksync;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication
@EnableJpaRepositories(basePackages = "com.worksync.repository", considerNestedRepositories = true)
public class WorkSyncApplication {
    public static void main(String[] args) {
        SpringApplication.run(WorkSyncApplication.class, args);
    }
}
