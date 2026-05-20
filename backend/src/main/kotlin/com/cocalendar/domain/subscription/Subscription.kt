package com.cocalendar.domain.subscription

import jakarta.persistence.*
import java.time.ZoneOffset
import java.time.ZonedDateTime

@Entity
@Table(name = "subscriptions")
class Subscription(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long = 0,

    @Column(name = "user_id", nullable = false)
    var userId: Long,

    @Column(name = "channel_id", nullable = false)
    var channelId: Long,

    @Column(name = "created_at", nullable = false, columnDefinition = "timestamptz")
    var createdAt: ZonedDateTime = ZonedDateTime.now(ZoneOffset.UTC),
)
