package com.javabuilder.taskpilot.configuration;

import org.springframework.boot.jackson.autoconfigure.JsonMapperBuilderCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import tools.jackson.core.json.JsonReadFeature;

@Configuration
public class JacksonConfiguration {

    @Bean
    JsonMapperBuilderCustomizer jsonCustomizer() {
        return builder -> builder.enable(JsonReadFeature.ALLOW_UNESCAPED_CONTROL_CHARS);
    }
}