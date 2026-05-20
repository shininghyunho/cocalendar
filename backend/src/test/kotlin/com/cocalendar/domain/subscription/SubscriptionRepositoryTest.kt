package com.cocalendar.domain.subscription

import com.cocalendar.domain.channel.Channel
import com.cocalendar.domain.channel.ChannelRepository
import com.cocalendar.domain.user.User
import com.cocalendar.domain.user.UserRepository
import com.cocalendar.support.RepositoryTestBase
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired

class SubscriptionRepositoryTest : RepositoryTestBase() {

    @Autowired private lateinit var subscriptionRepository: SubscriptionRepository
    @Autowired private lateinit var channelRepository: ChannelRepository
    @Autowired private lateinit var userRepository: UserRepository

    private var userId: Long = 0
    private var channelId: Long = 0

    @BeforeEach
    fun setUp() {
        subscriptionRepository.deleteAll()
        channelRepository.deleteAll()
        userRepository.deleteAll()
        val user = userRepository.save(User(nickname = "유저", oauthProvider = "GOOGLE", oauthProviderId = "g-001"))
        val channel = channelRepository.save(Channel(ownerId = user.id, name = "채널", color = "#000000"))
        userId = user.id
        channelId = channel.id
    }

    @Test
    fun `구독 여부를 확인한다`() {
        subscriptionRepository.save(Subscription(userId = userId, channelId = channelId))

        assertThat(subscriptionRepository.existsByUserIdAndChannelId(userId, channelId)).isTrue()
        assertThat(subscriptionRepository.existsByUserIdAndChannelId(userId, channelId + 1)).isFalse()
    }

    @Test
    fun `채널 구독자 수를 집계한다`() {
        val user2 = userRepository.save(User(nickname = "유저2", oauthProvider = "GOOGLE", oauthProviderId = "g-002"))
        subscriptionRepository.save(Subscription(userId = userId, channelId = channelId))
        subscriptionRepository.save(Subscription(userId = user2.id, channelId = channelId))

        assertThat(subscriptionRepository.countByChannelId(channelId)).isEqualTo(2)
    }

    @Test
    fun `유저 ID로 구독 목록을 조회한다`() {
        val channel2 = channelRepository.save(Channel(ownerId = userId, name = "채널2", color = "#FFFFFF"))
        subscriptionRepository.save(Subscription(userId = userId, channelId = channelId))
        subscriptionRepository.save(Subscription(userId = userId, channelId = channel2.id))

        val result = subscriptionRepository.findByUserId(userId)

        assertThat(result).hasSize(2)
    }

    @Test
    fun `구독을 취소한다`() {
        subscriptionRepository.save(Subscription(userId = userId, channelId = channelId))

        subscriptionRepository.deleteByUserIdAndChannelId(userId, channelId)

        assertThat(subscriptionRepository.existsByUserIdAndChannelId(userId, channelId)).isFalse()
    }
}
