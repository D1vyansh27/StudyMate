package com.studymate;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/** Starts the embedded web server. Spring finds every @RestController, @Repository and @Service in this package. */
@SpringBootApplication
public class StudyMateApplication {
    public static void main(String[] args) {
        SpringApplication.run(StudyMateApplication.class, args);
    }
}
