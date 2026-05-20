package com.cocalendar.domain.event

import com.cocalendar.domain.channel.Channel
import com.cocalendar.domain.channel.ChannelRepository
import com.cocalendar.domain.user.User
import com.cocalendar.domain.user.UserRepository
import com.cocalendar.support.RepositoryTestBase
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import java.time.ZoneOffset
import java.time.ZonedDateTime

class EventRepositoryTest : RepositoryTestBase() {

    @Autowired private lateinit var eventRepository: EventRepository
    @Autowired private lateinit var channelRepository: ChannelRepository
    @Autowired private lateinit var userRepository: UserRepository

    private var channelId: Long = 0

    private val juneStart = ZonedDateTime.of(2026, 6, 1, 0, 0, 0, 0, ZoneOffset.UTC)
    private val juneEnd   = ZonedDateTime.of(2026, 7, 1, 0, 0, 0, 0, ZoneOffset.UTC)

    @BeforeEach
    fun setUp() {
        eventRepository.deleteAll()
        channelRepository.deleteAll()
        userRepository.deleteAll()
        val owner = userRepository.save(User(nickname = "오너", oauthProvider = "GOOGLE", oauthProviderId = "g-001"))
        channelId = channelRepository.save(Channel(ownerId = owner.id, name = "채널", color = "#000000")).id
    }

    @Test
    fun `범위 내 이벤트를 조회한다`() {
        eventRepository.save(Event(
            channelId = channelId,
            title = "6월 이벤트",
            startTime = ZonedDateTime.of(2026, 6, 10, 9, 0, 0, 0, ZoneOffset.UTC),
            endTime   = ZonedDateTime.of(2026, 6, 10, 18, 0, 0, 0, ZoneOffset.UTC),
        ))

        val result = eventRepository.findOverlapping(listOf(channelId), juneStart, juneEnd)

        assertThat(result).hasSize(1)
        assertThat(result[0].title).isEqualTo("6월 이벤트")
    }

    @Test
    fun `범위 밖 이벤트는 조회되지 않는다`() {
        eventRepository.save(Event(
            channelId = channelId,
            title = "7월 이벤트",
            startTime = ZonedDateTime.of(2026, 7, 5, 9, 0, 0, 0, ZoneOffset.UTC),
            endTime   = ZonedDateTime.of(2026, 7, 5, 18, 0, 0, 0, ZoneOffset.UTC),
        ))

        val result = eventRepository.findOverlapping(listOf(channelId), juneStart, juneEnd)

        assertThat(result).isEmpty()
    }

    @Test
    fun `월 경계에 걸친 이벤트도 조회된다`() {
        eventRepository.save(Event(
            channelId = channelId,
            title = "경계 이벤트",
            startTime = ZonedDateTime.of(2026, 5, 30, 9, 0, 0, 0, ZoneOffset.UTC),
            endTime   = ZonedDateTime.of(2026, 6, 2, 18, 0, 0, 0, ZoneOffset.UTC),
        ))

        val result = eventRepository.findOverlapping(listOf(channelId), juneStart, juneEnd)

        assertThat(result).hasSize(1)
        assertThat(result[0].title).isEqualTo("경계 이벤트")
    }

    @Test
    fun `channelIds가 비어있으면 빈 리스트를 반환한다`() {
        eventRepository.save(Event(
            channelId = channelId,
            title = "이벤트",
            startTime = ZonedDateTime.of(2026, 6, 10, 9, 0, 0, 0, ZoneOffset.UTC),
            endTime   = ZonedDateTime.of(2026, 6, 10, 18, 0, 0, 0, ZoneOffset.UTC),
        ))

        val result = eventRepository.findOverlapping(emptyList(), juneStart, juneEnd)

        assertThat(result).isEmpty()
    }
}
