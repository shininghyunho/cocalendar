package com.cocalendar

import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication

@SpringBootApplication
class CocalendarApplication

fun main(args: Array<String>) {
	runApplication<CocalendarApplication>(*args)
}
