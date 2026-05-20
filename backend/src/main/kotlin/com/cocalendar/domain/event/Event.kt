package com.cocalendar.domain.event

import com.cocalendar.common.BaseEntity
import jakarta.persistence.*
import java.time.ZonedDateTime

@Entity
@Table(name = "events")
class Event(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long = 0,

    @Column(name = "channel_id", nullable = false)
    var channelId: Long,

    @Column(nullable = false, length = 255)
    var title: String,

    @Column(columnDefinition = "text")
    var description: String? = null,

    @Column(name = "start_time", nullable = false, columnDefinition = "timestamptz")
    var startTime: ZonedDateTime,

    @Column(name = "end_time", nullable = false, columnDefinition = "timestamptz")
    var endTime: ZonedDateTime,
) : BaseEntity()
