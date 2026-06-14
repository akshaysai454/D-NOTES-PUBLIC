'use client'

import {
  Box, Center, Flex, Heading, HStack, Icon, IconButton, Table,
  TableContainer, Tbody, Td, Text, Th, Thead, Tr, VStack, Badge,
  useDisclosure,
} from '@chakra-ui/react'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { FiArrowLeft, FiEye, FiFileText, FiImage, FiFile } from 'react-icons/fi'
import { NotePreviewModal } from '@/components/NotePreviewModal'

interface Note {
  id: string
  title: string
  description: string | null
  file_url: string
  file_type: string
  uploaded_at: string
  profiles: { email: string } | null
}

interface Subject {
  id: string
  name: string
  description: string | null
}

interface Props {
  subject: Subject | null
  notes: Note[]
}

const fileTypeIcons: Record<string, React.ElementType> = {
  pdf: FiFileText,
  image: FiImage,
  doc: FiFile,
}

export default function StudentNotesClient({ subject, notes }: Props) {
  const router = useRouter()
  const { isOpen, onOpen, onClose } = useDisclosure()
  const [selectedNote, setSelectedNote] = useState<Note | null>(null)

  function openPreview(note: Note) {
    setSelectedNote(note)
    onOpen()
  }

  return (
    <VStack align="stretch" spacing={6}>
      {/* Back button + header */}
      <HStack spacing={3} align="flex-start">
        <IconButton
          aria-label="Back to subjects"
          icon={<FiArrowLeft />}
          variant="ghost"
          onClick={() => router.push('/notes')}
          mt={1}
        />
        <Box>
          <Heading size="xl" fontWeight="800" letterSpacing="-0.5px">
            {subject?.name ?? 'Notes'}
          </Heading>
          {subject?.description && (
            <Text color="whiteAlpha.500" fontSize="sm" mt={1}>{subject.description}</Text>
          )}
        </Box>
      </HStack>

      {/* Notes table — read only, no CRUD buttons */}
      {notes.length === 0 ? (
        <Center py={16} flexDirection="column" gap={4}>
          <Icon as={FiFileText} boxSize={12} color="whiteAlpha.200" />
          <Text color="whiteAlpha.400">No notes available for this subject yet.</Text>
        </Center>
      ) : (
        <Box bg="surface.800" border="1px solid" borderColor="whiteAlpha.100" borderRadius="xl" overflow="hidden">
          <TableContainer>
            <Table variant="simple">
              <Thead>
                <Tr>
                  <Th>Title</Th>
                  <Th>Type</Th>
                  <Th>Uploaded By</Th>
                  <Th>Date</Th>
                  <Th isNumeric>Action</Th>
                </Tr>
              </Thead>
              <Tbody>
                {notes.map(note => {
                  const NoteIcon = fileTypeIcons[note.file_type] ?? FiFile
                  return (
                    <Tr
                      key={note.id}
                      cursor="pointer"
                      onClick={() => openPreview(note)}
                    >
                      <Td>
                        <HStack spacing={2}>
                          <Icon as={NoteIcon} color="brand.400" boxSize={4} flexShrink={0} />
                          <Box>
                            <Text fontWeight="600" noOfLines={1}>{note.title}</Text>
                            {note.description && (
                              <Text fontSize="xs" color="whiteAlpha.400" noOfLines={1}>{note.description}</Text>
                            )}
                          </Box>
                        </HStack>
                      </Td>
                      <Td>
                        <Badge
                          colorScheme={note.file_type === 'pdf' ? 'red' : note.file_type === 'image' ? 'blue' : 'green'}
                          variant="subtle" borderRadius="full" fontSize="xs"
                        >
                          {note.file_type.toUpperCase()}
                        </Badge>
                      </Td>
                      <Td color="whiteAlpha.500" fontSize="sm">{note.profiles?.email ?? '—'}</Td>
                      <Td color="whiteAlpha.400" fontSize="xs">
                        {new Date(note.uploaded_at).toLocaleDateString('en-IN', {
                          day: 'numeric', month: 'short', year: 'numeric',
                        })}
                      </Td>
                      <Td isNumeric>
                        <IconButton
                          aria-label="Preview note"
                          icon={<FiEye />}
                          size="sm"
                          variant="ghost"
                          color="brand.400"
                          _hover={{ bg: 'brand.900' }}
                          onClick={e => { e.stopPropagation(); openPreview(note) }}
                        />
                      </Td>
                    </Tr>
                  )
                })}
              </Tbody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {/* Preview Modal */}
      <NotePreviewModal isOpen={isOpen} onClose={onClose} note={selectedNote} />
    </VStack>
  )
}
