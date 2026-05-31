package com.property.market.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 健康检查控制器
 * 提供API服务健康状态检查接口
 */
@RestController
@RequestMapping("/api")
public class HealthController {

    /**
     * 健康检查接口
     * 用于监控API服务是否正常运行
     * 
     * @return "OK"表示服务正常
     */
    @GetMapping("/health")
    public String healthCheck() {
        return "OK";
    }
}
