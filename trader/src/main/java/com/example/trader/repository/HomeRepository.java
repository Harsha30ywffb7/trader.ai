package com.example.trader.repository;

import org.springframework.stereotype.Repository;

@Repository

/**
 * HomeRepository
 */
public class HomeRepository {

    public String getMessage(){
        return "This is from the getMessage function";
    }
}