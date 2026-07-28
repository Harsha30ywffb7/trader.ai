package com.example.trader.controllers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.example.trader.service.HomeService;

@RestController
public class HomeController {
    
    @Autowired
    private HomeService service;

    @GetMapping("/")
    public String home(){
        return service.getMessString();
    }
}
