'use client'

import {
  Box, SimpleGrid, Stat, StatLabel, StatNumber, StatHelpText,
  Heading, Text, VStack, HStack, Icon, Flex, Badge, Table,
  Thead, Tbody, Tr, Th, Td, TableContainer,
} from '@chakra-ui/react'
import { FiFolder, FiFileText, FiClock, FiTrendingUp } from 'react-icons/fi'

interface RecentUpload {
  id: string
  title: string
  uploaded_at: string
  subjects: { name: string } | null
  profiles: { email: string } | null
}

interface Props {
  totalSubjects: number
  totalNotes: number
  recentUploads: RecentUpload[]
}

function StatCard({ label, value, icon, helpText, color }: { label: string; value: number; icon: React.ElementType; helpText: string; color: string }) {
  return (
    <Box
      bg="surface.800" border="1px solid" borderColor="whiteAlpha.100"
      borderRadius="xl" p={5} position="relative" overflow="hidden"
      transition="all 0.2s"
      _hover={{ borderColor: 'brand.500', transform: 'translateY(-2px)', boxShadow: '0 8px 20px rgba(124,58,237,0.2)' }}
    >
      <Flex justify="space-between" align="flex-start">
        <Stat>
          <StatLabel color="whiteAlpha.500" fontSize="sm">{label}</StatLabel>
          <StatNumber fontSize="3xl" fontWeight="800" color="white" mt={1}>{value}</StatNumber>
          <StatHelpText color="whiteAlpha.400" fontSize="xs" mb={0}>{helpText}</StatHelpText>
        </Stat>
        <Flex
          w={11} h={11} borderRadius="xl"
          bg={`${color}.900`} align="center" justify="center"
          border="1px solid" borderColor={`${color}.700`}
        >
          <Icon as={icon} boxSize={5} color={`${color}.300`} />
        </Flex>
      </Flex>
      <Box
        position="absolute" bottom={0} left={0} right={0} h="2px"
        bgGradient={`linear(to-r, ${color}.600, ${color}.400)`}
        opacity={0.6}
      />
    </Box>
  )
}

export default function AdminDashboardClient({ totalSubjects, totalNotes, recentUploads }: Props) {
  return (
    <VStack align="stretch" spacing={8} pt={{ base: 4, md: 0 }} px={{ base: 4, md: 0 }}>
      {/* Header */}
      <Box>
        <Heading size="lg" fontWeight="800" letterSpacing="-0.5px">Dashboard</Heading>
        <Text color="whiteAlpha.500" fontSize="sm" mt={1}>Overview of your D-Notes platform</Text>
      </Box>

      {/* Stat cards */}
      <SimpleGrid columns={{ base: 1, sm: 2, lg: 3 }} spacing={4}>
        <StatCard label="Total Subjects" value={totalSubjects} icon={FiFolder} helpText="All subjects created" color="brand" />
        <StatCard label="Total Notes" value={totalNotes} icon={FiFileText} helpText="Files uploaded across all subjects" color="purple" />
        <StatCard label="Recent Uploads" value={recentUploads.length} icon={FiTrendingUp} helpText="In the last batch" color="blue" />
      </SimpleGrid>

      {/* Recent uploads */}
      <Box>
        <HStack mb={4}>
          <Icon as={FiClock} color="brand.400" />
          <Heading size="sm" fontWeight="700">Recent Uploads</Heading>
        </HStack>

        {recentUploads.length === 0 ? (
          <Box
            bg="surface.800" border="1px solid" borderColor="whiteAlpha.100"
            borderRadius="xl" p={10} textAlign="center"
          >
            <Icon as={FiFileText} boxSize={10} color="whiteAlpha.200" mb={3} />
            <Text color="whiteAlpha.400">No notes uploaded yet. Start by creating a subject!</Text>
          </Box>
        ) : (
          <Box bg="surface.800" border="1px solid" borderColor="whiteAlpha.100" borderRadius="xl" overflow="hidden">
            <TableContainer>
              <Table variant="simple" size="sm">
                <Thead>
                  <Tr>
                    <Th>Title</Th>
                    <Th>Subject</Th>
                    <Th>Uploaded By</Th>
                    <Th>Date</Th>
                  </Tr>
                </Thead>
                <Tbody>
                  {recentUploads.map(upload => (
                    <Tr key={upload.id}>
                      <Td fontWeight="600" color="whiteAlpha.900">{upload.title}</Td>
                      <Td>
                        <Badge colorScheme="brand" variant="subtle" borderRadius="full" fontSize="xs">
                          {upload.subjects?.name ?? '—'}
                        </Badge>
                      </Td>
                      <Td color="whiteAlpha.500" fontSize="sm">{upload.profiles?.email ?? '—'}</Td>
                      <Td color="whiteAlpha.400" fontSize="xs">
                        {new Date(upload.uploaded_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </Td>
                    </Tr>
                  ))}
                </Tbody>
              </Table>
            </TableContainer>
          </Box>
        )}
      </Box>
    </VStack>
  )
}
