package com.cocalendar.common

import jakarta.persistence.Column
import jakarta.persistence.MappedSuperclass
import java.time.ZoneOffset
import java.time.ZonedDateTime

@MappedSuperclass
abstract class BaseEntity {
    @Column(name = "created_at", nullable = false, columnDefinition = "timestamptz")
    var createdAt: ZonedDateTime = ZonedDateTime.now(ZoneOffset.UTC)

    @Column(name = "updated_at", nullable = false, columnDefinition = "timestamptz")
    var updatedAt: ZonedDateTime = ZonedDateTime.now(ZoneOffset.UTC)
}
