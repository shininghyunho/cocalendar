package com.cocalendar.domain.event

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query
import org.springframework.data.repository.query.Param
import java.time.ZonedDateTime

interface EventRepository : JpaRepository<Event, Long> {
    @Query("""
        SELECT e FROM Event e
        WHERE e.channelId IN :channelIds
          AND e.startTime < :rangeEnd
          AND e.endTime > :rangeStart
    """)
    fun findOverlapping(
        @Param("channelIds") channelIds: List<Long>,
        @Param("rangeStart") rangeStart: ZonedDateTime,
        @Param("rangeEnd") rangeEnd: ZonedDateTime,
    ): List<Event>

    fun findByChannelId(channelId: Long): List<Event>
    fun deleteByChannelId(channelId: Long)
}
