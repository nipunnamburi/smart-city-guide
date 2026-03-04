package com.smartcity.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

import com.smartcity.service.UserService;

@Controller
public class AuthController {

    @Autowired
    private UserService service;

        @GetMapping("/login")
    public String login() {
        return "login";   // loads login.html
    }

    @GetMapping("/register")
    public String register() {
        return "register"; // loads register.html
    }
}