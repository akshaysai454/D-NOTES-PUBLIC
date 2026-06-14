'use client'

import {
  Box, Heading, HStack, Icon, Text, VStack, Table, TableContainer,
  Tbody, Td, Th, Thead, Tr, Badge, Center,
} from '@chakra-ui/react'
import { FiClock, FiActivity } from 'react-icons/fi'

interface Upload {
  id: string
  title: string
  file_type: string
  uploaded_at: string
  subjects: { name: string } | null
  profiles: { email: string } | null
}

export default function ActivityClient({ uploads }: { uploads: Upload[] }) {
  return (
    <VStack align="stretch" spacing={6} pt={{ base: 4, md: 0 }} px={{ base: 4, md: 0 }}>
      <Box>
        <Heading size="lg" fontWeight="800" letterSpacing="-0.5px">Activity Log</Heading>
        <Text color="whiteAlpha.500" fontSize="sm" mt={1}>Recent file uploads across all subjects</Text>
      </Box>

      {uploads.length === 0 ? (
        <Center py={16} flexDirection="column" gap={4}>
          <Icon as={FiActivity} boxSize={12} color="whiteAlpha.200" />
          <Text color="whiteAlpha.400">No uploads recorded yet.</Text>
        </Center>
      ) : (
        <Box bg="surface.800" border="1px solid" borderColor="whiteAlpha.100" borderRadius="xl" overflow="hidden">
          <TableContainer>
            <Table variant="simple">
              <Thead>
                <Tr>
                  <Th>Title</Th>
                  <Th>Subject</Th>
                  <Th>Type</Th>
                  <Th>Uploaded By</Th>
                  <Th>When</Th>
                </Tr>
              </Thead>
              <Tbody>
                {uploads.map(u => (
                  <Tr key={u.id}>
                    <Td fontWeight="600" color="whiteAlpha.900">{u.title}</Td>
                    <Td>
                      <Badge colorScheme="brand" variant="subtle" borderRadius="full" fontSize="xs">
                        {u.subjects?.name ?? '—'}
                      </Badge>
                    </Td>
                    <Td>
                      <Badge
                        colorScheme={u.file_type === 'pdf' ? 'red' : u.file_type === 'image' ? 'blue' : 'green'}
                        variant="subtle" borderRadius="full" fontSize="xs"
                      >
                        {u.file_type.toUpperCase()}
                      </Badge>
                    </Td>
                    <Td color="whiteAlpha.500" fontSize="sm">{u.profiles?.email ?? '—'}</Td>
                    <Td color="whiteAlpha.400" fontSize="xs">
                      <HStack spacing={1}>
                        <Icon as={FiClock} boxSize={3} />
                        <Text>
                          {new Date(u.uploaded_at).toLocaleString('en-IN', {
                            day: 'numeric', month: 'short', year: 'numeric',
                            hour: '2-digit', minute: '2-digit',
                          })}
                        </Text>
                      </HStack>
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          </TableContainer>
        </Box>
      )}
    </VStack>
  )
}
