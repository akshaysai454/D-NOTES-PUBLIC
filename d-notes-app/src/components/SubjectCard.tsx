'use client'

import {
  Box, Text, Badge, Flex, Icon, Heading, HStack,
} from '@chakra-ui/react'
import { useRouter } from 'next/navigation'
import { FiArrowRight, FiBookOpen } from 'react-icons/fi'

interface SubjectCardProps {
  id: string
  name: string
  description?: string | null
  noteCount?: number
  href: string
}

export function SubjectCard({ id, name, description, noteCount = 0, href }: SubjectCardProps) {
  const router = useRouter()

  return (
    <Box
      bg="surface.800"
      border="1px solid"
      borderColor="whiteAlpha.100"
      borderRadius="xl"
      p={5}
      cursor="pointer"
      role="group"
      onClick={() => router.push(href)}
      transition="all 0.2s"
      _hover={{
        borderColor: 'brand.500',
        transform: 'translateY(-3px)',
        boxShadow: '0 12px 30px rgba(124,58,237,0.25)',
      }}
      position="relative"
      overflow="hidden"
    >
      {/* Accent top bar */}
      <Box
        position="absolute" top={0} left={0} right={0} h="3px"
        bgGradient="linear(to-r, brand.500, purple.400)"
        transform="scaleX(0)"
        _groupHover={{ transform: 'scaleX(1)' }}
        transition="transform 0.3s"
        transformOrigin="left"
      />

      <Flex align="flex-start" justify="space-between" mb={3}>
        <Flex
          w={10} h={10} borderRadius="lg"
          bg="brand.900" align="center" justify="center"
          _groupHover={{ bg: 'brand.800' }}
          transition="background 0.2s"
        >
          <Icon as={FiBookOpen} color="brand.300" boxSize={4} />
        </Flex>
        <Icon
          as={FiArrowRight} color="whiteAlpha.300" boxSize={4}
          _groupHover={{ color: 'brand.400', transform: 'translateX(3px)' }}
          transition="all 0.2s"
        />
      </Flex>

      <Heading size="sm" fontWeight="700" mb={1} noOfLines={1}>
        {name}
      </Heading>

      {description && (
        <Text fontSize="xs" color="whiteAlpha.500" noOfLines={2} mb={3}>
          {description}
        </Text>
      )}

      <HStack mt={description ? 0 : 3} spacing={2}>
        <Badge colorScheme="brand" variant="subtle" fontSize="2xs" borderRadius="full" px={2}>
          {noteCount} {noteCount === 1 ? 'note' : 'notes'}
        </Badge>
      </HStack>
    </Box>
  )
}
