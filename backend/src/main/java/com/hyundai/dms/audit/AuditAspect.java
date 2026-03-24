package com.hyundai.dms.audit;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hyundai.dms.common.enums.ActionType;
import com.hyundai.dms.security.CustomUserDetails;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.AfterReturning;
import org.aspectj.lang.annotation.Aspect;
import org.slf4j.MDC;
import org.springframework.scheduling.annotation.Async;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.lang.reflect.Method;
import java.time.LocalDateTime;

@Slf4j
@Aspect
@Component
@RequiredArgsConstructor
public class AuditAspect {

    private final AuditLogRepository auditLogRepository;
    private final ObjectMapper objectMapper;

    @AfterReturning(
            pointcut = "@annotation(audited)",
            returning = "result",
            argNames = "joinPoint,audited,result"
    )
    public void afterAuditedMethod(JoinPoint joinPoint, Audited audited, Object result) {
        try {
            String entityName = audited.entity();
            ActionType action = audited.action();
            Long entityId = extractEntityId(result, joinPoint.getArgs());
            String newValue = serializeToJson(result);
            Long performedBy = getCurrentUserId();
            String ipAddress = getClientIpAddress();
            String correlationId = MDC.get("correlationId");

            persistAuditLog(entityName, entityId, action, null, newValue, performedBy, ipAddress, correlationId);
        } catch (Exception e) {
            log.error("Failed to create audit log: {}", e.getMessage(), e);
        }
    }

    @Async("auditTaskExecutor")
    public void persistAuditLog(String entityName, Long entityId, ActionType action,
                                 String oldValue, String newValue, Long performedBy,
                                 String ipAddress, String correlationId) {
        try {
            AuditLog auditLog = AuditLog.builder()
                    .entityName(entityName)
                    .entityId(entityId != null ? entityId : 0L)
                    .action(action)
                    .oldValue(oldValue)
                    .newValue(newValue)
                    .performedBy(performedBy)
                    .performedAt(LocalDateTime.now())
                    .ipAddress(ipAddress)
                    .correlationId(correlationId)
                    .build();

            auditLogRepository.save(auditLog);
            log.debug("Audit log saved: {} {} on {}#{}", action, entityName, entityName, entityId);
        } catch (Exception e) {
            log.error("Failed to persist audit log: {}", e.getMessage(), e);
        }
    }

    private Long extractEntityId(Object result, Object[] args) {
        if (result != null) {
            try {
                Method getId = result.getClass().getMethod("getId");
                Object id = getId.invoke(result);
                if (id instanceof Long) {
                    return (Long) id;
                }
            } catch (Exception ignored) {
                // Result doesn't have getId(), try args
            }
        }

        // Try first Long argument as entity ID
        for (Object arg : args) {
            if (arg instanceof Long) {
                return (Long) arg;
            }
        }

        return null;
    }

    private String serializeToJson(Object obj) {
        try {
            if (obj == null) return null;
            return objectMapper.writeValueAsString(obj);
        } catch (Exception e) {
            log.warn("Failed to serialize audit value: {}", e.getMessage());
            return null;
        }
    }

    private Long getCurrentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof CustomUserDetails userDetails) {
            return userDetails.getId();
        }
        return null;
    }

    private String getClientIpAddress() {
        try {
            ServletRequestAttributes attributes =
                    (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            if (attributes != null) {
                HttpServletRequest request = attributes.getRequest();
                String xForwardedFor = request.getHeader("X-Forwarded-For");
                if (xForwardedFor != null && !xForwardedFor.isEmpty()) {
                    return xForwardedFor.split(",")[0].trim();
                }
                return request.getRemoteAddr();
            }
        } catch (Exception ignored) {
            // Not in request context
        }
        return null;
    }
}
