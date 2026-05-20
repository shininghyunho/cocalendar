package com.cocalendar.domain.channel

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query
import org.springframework.data.repository.query.Param

interface ChannelRepository : JpaRepository<Channel, Long> {
    @Query(
        value = "SELECT * FROM channels WHERE name ILIKE '%' || :keyword || '%'",
        nativeQuery = true,
    )
    fun searchByName(@Param("keyword") keyword: String): List<Channel>

    fun findByOwnerId(ownerId: Long): List<Channel>
}
