package com.smartcity.controller;

import com.smartcity.entity.Place;
import com.smartcity.service.PlaceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;

@Controller
public class AdminController {

    @Autowired
    private PlaceService service;

    @GetMapping("/admin")
    public String adminPage() {
        return "admin";
    }

    @PostMapping("/admin/add")
    public String addPlace(Place place) {
        service.save(place);
        return "redirect:/home";
    }
}