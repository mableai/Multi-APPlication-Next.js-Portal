package com.property.market.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * OpenAPI/Swagger配置类
 * 配置API文档的基本信息，包括标题、版本和描述
 */
@Configuration
public class OpenApiConfig {

    /**
     * 配置自定义OpenAPI文档
     * 
     * @return 配置好的OpenAPI对象
     */
    @Bean
    public OpenAPI customOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Market Analysis API")
                        .version("1.0.0")
                        .description("API for market analysis and property simulation"));
    }
}
