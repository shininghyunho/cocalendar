package com.cocalendar.domain.user

import com.cocalendar.support.RepositoryTestBase
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired

class UserRepositoryTest : RepositoryTestBase() {

    @Autowired
    private lateinit var userRepository: UserRepository

    @BeforeEach
    fun setUp() {
        userRepository.deleteAll()
    }

    @Test
    fun `OAuth 계정으로 유저를 조회한다`() {
        userRepository.save(User(nickname = "테스터", oauthProvider = "GOOGLE", oauthProviderId = "g-001"))

        val found = userRepository.findByOauthProviderAndOauthProviderId("GOOGLE", "g-001")

        assertThat(found).isNotNull
        assertThat(found!!.nickname).isEqualTo("테스터")
    }

    @Test
    fun `존재하지 않는 OAuth 계정 조회 시 null을 반환한다`() {
        val found = userRepository.findByOauthProviderAndOauthProviderId("GOOGLE", "not-exist")

        assertThat(found).isNull()
    }
}
