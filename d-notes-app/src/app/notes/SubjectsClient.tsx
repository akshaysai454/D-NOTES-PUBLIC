'use client'

import {
  Box, Center, Heading, Icon, Input, InputGroup, InputLeftElement,
  SimpleGrid, Text, VStack,
} from '@chakra-ui/react'
import { useState } from 'react'
import { FiBookOpen, FiSearch } from 'react-icons/fi'
import { SubjectCard } from '@/components/SubjectCard'

interface Subject {
  id: string
  name: string
  description: string | null
  created_at: string
}

interface Props {
  subjects: Subject[]
  noteCounts: Record<string, number>
}

export default function StudentSubjectsClient({ subjects, noteCounts }: Props) {
  const [search, setSearch] = useState('')

  const filtered = subjects.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    (s.description ?? '').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <VStack align="stretch" spacing={8}>
      {/* Header */}
      <Box>
        <Heading size="xl" fontWeight="800" letterSpacing="-0.5px">Class Notes</Heading>
        <Text color="whiteAlpha.500" mt={1}>
          Browse your class subjects and access notes
        </Text>
      </Box>

      {/* Search */}
      <InputGroup maxW="400px">
        <InputLeftElement pointerEvents="none">
          <Icon as={FiSearch} color="whiteAlpha.400" />
        </InputLeftElement>
        <Input
          placeholder="Search subjects..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          pl={10}
        />
      </InputGroup>

      {/* Subject grid */}
      {filtered.length === 0 ? (
        <Center py={16} flexDirection="column" gap={4}>
          <Icon as={FiBookOpen} boxSize={12} color="whiteAlpha.200" />
          <Text color="whiteAlpha.400">
            {search ? 'No subjects match your search.' : 'No subjects available yet.'}
          </Text>
        </Center>
      ) : (
        <SimpleGrid columns={{ base: 1, sm: 2, lg: 3, xl: 4 }} spacing={4}>
          {filtered.map(subject => (
            <SubjectCard
              key={subject.id}
              id={subject.id}
              name={subject.name}
              description={subject.description}
              noteCount={noteCounts[subject.id] ?? 0}
              href={`/notes/${subject.id}`}
            />
          ))}
        </SimpleGrid>
      )}
    </VStack>
  )
}
