package com.tsamaster;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class TsaMasterApplication {
    public static void main(String[] args) {
        SpringApplication.run(TsaMasterApplication.class, args);
    }
}
