package com.cocalendar.domain.subscription

import org.springframework.data.jpa.repository.JpaRepository

interface SubscriptionRepository : JpaRepository<Subscription, Long> {
    fun findByUserId(userId: Long): List<Subscription>
    fun existsByUserIdAndChannelId(userId: Long, channelId: Long): Boolean
    fun deleteByUserIdAndChannelId(userId: Long, channelId: Long)
    fun countByChannelId(channelId: Long): Long
}
