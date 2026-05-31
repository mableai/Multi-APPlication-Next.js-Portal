package com.property.market;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cache.annotation.EnableCaching;

/**
 * 房产市场分析应用主启动类
 * 配置Spring Boot应用并启用缓存功能
 */
@SpringBootApplication
@EnableCaching
public class MarketAnalysisApplication {
    /**
     * 应用入口方法
     * 启动Spring Boot应用程序
     * 
     * @param args 命令行参数
     */
    public static void main(String[] args) {
        SpringApplication.run(MarketAnalysisApplication.class, args);
    }
}
