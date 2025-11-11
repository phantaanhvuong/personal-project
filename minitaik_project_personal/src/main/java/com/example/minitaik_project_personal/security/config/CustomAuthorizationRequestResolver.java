package com.example.minitaik_project_personal.security.config;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.security.oauth2.client.web.DefaultOAuth2AuthorizationRequestResolver;
import org.springframework.security.oauth2.client.web.OAuth2AuthorizationRequestResolver;
import org.springframework.security.oauth2.core.endpoint.OAuth2AuthorizationRequest;

import java.util.HashMap;
import java.util.Map;

public class CustomAuthorizationRequestResolver implements OAuth2AuthorizationRequestResolver {

    private final DefaultOAuth2AuthorizationRequestResolver defaultResolver;
    private static final String GOOGLE_REGISTRATION_ID = "google";

    // ⚠️ Giữ lại Constructor chuẩn này để Spring biết cách tạo DefaultResolver
    public CustomAuthorizationRequestResolver(ClientRegistrationRepository clientRegistrationRepository) {
        this.defaultResolver = new DefaultOAuth2AuthorizationRequestResolver(
                clientRegistrationRepository, "/oauth2/authorization");
    }

    // ❌ LOẠI BỎ HOÀN TOÀN PHƯƠNG THỨC NÀY
    @Override
    public OAuth2AuthorizationRequest resolve(HttpServletRequest request) {
        // Ta không cần tùy chỉnh ở đây, vì nó có thể gây ra lỗi.
        // Spring sẽ cố gắng gọi resolve(request, clientRegistrationId) sau.
        return defaultResolver.resolve(request);
    }


    // ✅ TẬP TRUNG TÙY CHỈNH TẠI ĐÂY (Vì có sẵn clientRegistrationId)
    @Override
    public OAuth2AuthorizationRequest resolve(HttpServletRequest request, String clientRegistrationId) {

        // 1. Gọi phương thức mặc định để lấy request
        OAuth2AuthorizationRequest authorizationRequest = defaultResolver.resolve(request, clientRegistrationId);

        // 2. Kiểm tra nếu request là của Google
        if (authorizationRequest != null && clientRegistrationId.equals(GOOGLE_REGISTRATION_ID)) {

            // 3. FIX: Thêm cả 'select_account' và 'consent' để buộc Google hiển thị màn hình chọn tài khoản
            Map<String, Object> additionalParameters = new HashMap<>(authorizationRequest.getAdditionalParameters());

            // ✅ ĐÂY LÀ DÒNG FIX
            additionalParameters.put("prompt", "select_account consent");

            // 4. Xây dựng lại AuthorizationRequest
            return OAuth2AuthorizationRequest.from(authorizationRequest)
                    .additionalParameters(additionalParameters)
                    .build();
        }
        return authorizationRequest;
    }
}