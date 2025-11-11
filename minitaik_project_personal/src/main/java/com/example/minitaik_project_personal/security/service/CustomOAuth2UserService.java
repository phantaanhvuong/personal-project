// File: com.example.minitaik_project_personal.security.service.CustomOAuth2UserService.java

package com.example.minitaik_project_personal.security.service;

import lombok.RequiredArgsConstructor;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CustomOAuth2UserService extends DefaultOAuth2UserService {

    // XÓA userRepository khỏi đây, vì ta không cần dùng nó
    // private final IUserRepository userRepository;

    @Override
    public OAuth2User loadUser(OAuth2UserRequest userRequest) {
        OAuth2User oAuth2User = super.loadUser(userRequest);

        // Vẫn giữ lại kiểm tra email
        String email = oAuth2User.getAttribute("email");
        if (email == null) {
            throw new RuntimeException("Email not found from Google provider");
        }

        // XÓA TẤT CẢ LOGIC TÌM/TẠO/LƯU USER TẠI ĐÂY!
        // Logic đó sẽ được chuyển xuống OAuth2SuccessHandler.

        return oAuth2User; // Chỉ trả về đối tượng OAuth2User do Spring tạo
    }
}