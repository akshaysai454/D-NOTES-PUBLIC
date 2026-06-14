'use client'

import {
  Box, Button, Flex, FormControl, FormLabel, Heading,
  Input, Text, VStack, useToast, Icon, InputGroup,
  InputRightElement, IconButton, Badge,
} from '@chakra-ui/react'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { FiEye, FiEyeOff, FiBookOpen } from 'react-icons/fi'

export const dynamic = 'force-dynamic'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const toast = useToast()

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const supabase = createClient()

    const { data, error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      toast({
        title: 'Login failed',
        description: error.message,
        status: 'error',
        duration: 4000,
        isClosable: true,
        position: 'top',
      })
      setLoading(false)
      return
    }

    if (data.user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', data.user.id)
        .single()

      if (profile?.role === 'admin') {
        router.push('/admin/dashboard')
      } else {
        router.push('/notes')
      }
    }

    setLoading(false)
  }

  return (
    <Flex minH="100vh" align="center" justify="center" bg="surface.900" position="relative" overflow="hidden">
      {/* Ambient glow */}
      <Box
        position="absolute" top="-20%" left="50%" transform="translateX(-50%)"
        w="600px" h="600px" borderRadius="full"
        bg="brand.600" opacity={0.08} filter="blur(80px)" pointerEvents="none"
      />
      <Box
        position="absolute" bottom="-10%" right="10%"
        w="400px" h="400px" borderRadius="full"
        bg="purple.600" opacity={0.06} filter="blur(60px)" pointerEvents="none"
      />

      <Box
        w={{ base: 'full', sm: '420px' }}
        mx={{ base: 4, sm: 0 }}
        bg="surface.800"
        border="1px solid"
        borderColor="whiteAlpha.100"
        borderRadius="2xl"
        p={8}
        boxShadow="0 25px 50px rgba(0,0,0,0.5)"
        backdropFilter="blur(20px)"
      >
        {/* Logo */}
        <VStack spacing={1} mb={8}>
          <Flex
            w={14} h={14} borderRadius="xl"
            bg="brand.500" align="center" justify="center"
            boxShadow="0 0 20px rgba(124,58,237,0.5)"
            mb={3}
          >
            <Icon as={FiBookOpen} boxSize={6} color="white" />
          </Flex>
          <Heading size="lg" fontWeight="800" letterSpacing="-0.5px">
            D-Notes
          </Heading>
          <Badge colorScheme="brand" variant="subtle" fontSize="xs" px={2} py={0.5} borderRadius="full">
            Class Notes Platform
          </Badge>
          <Text color="whiteAlpha.500" fontSize="sm" mt={1}>
            Sign in to access your notes
          </Text>
        </VStack>

        <form onSubmit={handleLogin}>
          <VStack spacing={4}>
            <FormControl isRequired>
              <FormLabel fontSize="sm" color="whiteAlpha.700" mb={1}>Email</FormLabel>
              <Input
                id="login-email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                size="md"
              />
            </FormControl>

            <FormControl isRequired>
              <FormLabel fontSize="sm" color="whiteAlpha.700" mb={1}>Password</FormLabel>
              <InputGroup>
                <Input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  pr="3rem"
                />
                <InputRightElement>
                  <IconButton
                    aria-label="Toggle password"
                    icon={showPassword ? <FiEyeOff /> : <FiEye />}
                    size="sm"
                    variant="ghost"
                    onClick={() => setShowPassword(v => !v)}
                    color="whiteAlpha.500"
                  />
                </InputRightElement>
              </InputGroup>
            </FormControl>

            <Button
              id="login-submit"
              type="submit"
              isLoading={loading}
              loadingText="Signing in..."
              w="full"
              size="md"
              mt={2}
              bg="brand.500"
              color="white"
              _hover={{ bg: 'brand.600', transform: 'translateY(-1px)', boxShadow: '0 8px 25px rgba(124,58,237,0.4)' }}
              transition="all 0.2s"
              fontWeight="600"
            >
              Sign In
            </Button>
          </VStack>
        </form>

        <Text fontSize="xs" color="whiteAlpha.300" textAlign="center" mt={6}>
          Student? Use the shared class credentials provided by your class rep.
        </Text>
      </Box>
    </Flex>
  )
}
