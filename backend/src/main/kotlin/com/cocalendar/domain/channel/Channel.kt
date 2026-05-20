package com.cocalendar.domain.channel

import com.cocalendar.common.BaseEntity
import jakarta.persistence.*

@Entity
@Table(name = "channels")
class Channel(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long = 0,

    @Column(name = "owner_id", nullable = false)
    var ownerId: Long,

    @Column(nullable = false, length = 100)
    var name: String,

    @Column(columnDefinition = "text")
    var description: String? = null,

    @Column(nullable = false, length = 7)
    var color: String,
) : BaseEntity()
