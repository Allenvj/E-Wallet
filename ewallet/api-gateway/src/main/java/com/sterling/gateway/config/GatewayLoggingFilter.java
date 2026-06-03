package com.sterling.gateway.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import reactor.core.publisher.Mono;

/**
 * Global logging filter — logs every request that passes through the gateway.
 * Shows: method, path, status code, time taken.
 */
@Configuration
@Slf4j
public class GatewayLoggingFilter {

    @Bean
    @Order(Ordered.HIGHEST_PRECEDENCE)
    public GlobalFilter loggingFilter() {
        return (exchange, chain) -> {
            long startTime = System.currentTimeMillis();
            String method = exchange.getRequest().getMethod().name();
            String path   = exchange.getRequest().getURI().getPath();

            log.info("→ GATEWAY REQUEST  [{} {}]", method, path);

            return chain.filter(exchange).then(Mono.fromRunnable(() -> {
                long duration = System.currentTimeMillis() - startTime;
                int status = exchange.getResponse().getStatusCode() != null
                        ? exchange.getResponse().getStatusCode().value() : 0;
                log.info("← GATEWAY RESPONSE [{} {}] status={} time={}ms", method, path, status, duration);
            }));
        };
    }
}
