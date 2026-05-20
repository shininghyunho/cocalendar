package com.cocalendar.domain.channel

import com.cocalendar.domain.user.User
import com.cocalendar.domain.user.UserRepository
import com.cocalendar.support.RepositoryTestBase
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired

class ChannelRepositoryTest : RepositoryTestBase() {

    @Autowired private lateinit var channelRepository: ChannelRepository
    @Autowired private lateinit var userRepository: UserRepository

    private var ownerId: Long = 0

    @BeforeEach
    fun setUp() {
        channelRepository.deleteAll()
        userRepository.deleteAll()
        ownerId = userRepository.save(
            User(nickname = "오너", oauthProvider = "GOOGLE", oauthProviderId = "g-001")
        ).id
    }

    @Test
    fun `채널명 부분 문자열로 검색한다`() {
        channelRepository.save(Channel(ownerId = ownerId, name = "카카오 공식", color = "#FFCD00"))
        channelRepository.save(Channel(ownerId = ownerId, name = "네이버 개발자", color = "#03C75A"))

        val result = channelRepository.searchByName("카카오")

        assertThat(result).hasSize(1)
        assertThat(result[0].name).isEqualTo("카카오 공식")
    }

    @Test
    fun `채널명 검색은 대소문자를 무시한다`() {
        channelRepository.save(Channel(ownerId = ownerId, name = "Kakao Official", color = "#FFCD00"))

        val result = channelRepository.searchByName("kakao")

        assertThat(result).hasSize(1)
    }

    @Test
    fun `검색 결과가 없으면 빈 리스트를 반환한다`() {
        val result = channelRepository.searchByName("존재하지않는채널")

        assertThat(result).isEmpty()
    }

    @Test
    fun `owner_id로 채널 목록을 조회한다`() {
        channelRepository.save(Channel(ownerId = ownerId, name = "채널1", color = "#000000"))
        channelRepository.save(Channel(ownerId = ownerId, name = "채널2", color = "#FFFFFF"))

        val result = channelRepository.findByOwnerId(ownerId)

        assertThat(result).hasSize(2)
    }
}
