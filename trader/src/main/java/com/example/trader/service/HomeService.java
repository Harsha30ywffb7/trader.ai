package com.example.trader.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.trader.repository.HomeRepository;

@Service


public class HomeService{

    @Autowired
    private HomeRepository repository;
    public String getMessString(){
        return repository.getMessage();
    }
}
