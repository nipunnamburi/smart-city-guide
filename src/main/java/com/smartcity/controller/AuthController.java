package com.smartcity.controller;

import com.smartcity.entity.User;
import com.smartcity.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;

@Controller
public class AuthController {

    @Autowired
    private UserService service;

    @GetMapping("/register")
    public String registerPage() {
        return "register";
    }

    @PostMapping("/register")
    public String register(User user) {
        service.save(user);
        return "login";
    }

    @GetMapping("/login")
    public String login() {
        return "login";
    }
}