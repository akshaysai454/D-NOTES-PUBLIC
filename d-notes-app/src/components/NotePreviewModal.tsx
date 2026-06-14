'use client'

import {
  Modal, ModalOverlay, ModalContent, ModalHeader, ModalBody, ModalFooter,
  ModalCloseButton, Button, Text, Box, Badge, Flex, Icon, Spinner, Center,
  useToast, HStack,
} from '@chakra-ui/react'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { FiDownload, FiFileText, FiImage, FiFile } from 'react-icons/fi'

interface NotePreviewModalProps {
  isOpen: boolean
  onClose: () => void
  note: {
    id: string
    title: string
    description?: string | null
    file_url: string
    file_type: string
    uploaded_at: string
  } | null
}

const fileTypeIcons: Record<string, React.ElementType> = {
  pdf: FiFileText,
  image: FiImage,
  doc: FiFile,
}

const fileTypeBadgeColors: Record<string, string> = {
  pdf: 'red',
  image: 'blue',
  doc: 'green',
}

export function NotePreviewModal({ isOpen, onClose, note }: NotePreviewModalProps) {
  const [signedUrl, setSignedUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const toast = useToast()
  const supabase = createClient()

  useEffect(() => {
    if (!note || !isOpen) return
    setSignedUrl(null)
    setLoading(true)

    supabase.storage
      .from('notes')
      .createSignedUrl(note.file_url, 3600) // 1 hour expiry
      .then(({ data, error }) => {
        if (error) {
          toast({ title: 'Failed to load file', description: error.message, status: 'error', duration: 3000 })
        } else {
          setSignedUrl(data.signedUrl)
        }
        setLoading(false)
      })
  }, [note, isOpen])

  const IconComponent = note ? (fileTypeIcons[note.file_type] ?? FiFile) : FiFile

  function handleDownload() {
    if (!signedUrl || !note) return
    const a = document.createElement('a')
    a.href = signedUrl
    a.download = note.title
    a.click()
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="4xl" scrollBehavior="inside">
      <ModalOverlay backdropFilter="blur(6px)" bg="blackAlpha.800" />
      <ModalContent bg="surface.800" border="1px solid" borderColor="whiteAlpha.100" borderRadius="2xl" mx={4}>
        <ModalHeader pb={0}>
          <HStack spacing={3}>
            <Flex
              w={9} h={9} borderRadius="lg" bg="brand.900"
              align="center" justify="center" flexShrink={0}
            >
              <Icon as={IconComponent} color="brand.300" boxSize={4} />
            </Flex>
            <Box flex={1} minW={0}>
              <Text fontWeight="700" noOfLines={1}>{note?.title}</Text>
              {note && (
                <HStack spacing={2} mt={0.5}>
                  <Badge
                    colorScheme={fileTypeBadgeColors[note.file_type] ?? 'gray'}
                    variant="subtle" fontSize="2xs" borderRadius="full"
                  >
                    {note.file_type.toUpperCase()}
                  </Badge>
                  <Text fontSize="xs" color="whiteAlpha.400">
                    {new Date(note.uploaded_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </Text>
                </HStack>
              )}
            </Box>
          </HStack>
        </ModalHeader>
        <ModalCloseButton top={4} right={4} />

        <ModalBody py={4}>
          {note?.description && (
            <Text fontSize="sm" color="whiteAlpha.600" mb={4}>
              {note.description}
            </Text>
          )}

          <Box
            borderRadius="xl" overflow="hidden"
            border="1px solid" borderColor="whiteAlpha.100"
            bg="surface.900" minH="400px"
          >
            {loading ? (
              <Center h="400px">
                <Spinner size="xl" color="brand.400" thickness="3px" />
              </Center>
            ) : signedUrl ? (
              note?.file_type === 'image' ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={signedUrl}
                  alt={note?.title}
                  style={{ width: '100%', maxHeight: '600px', objectFit: 'contain', display: 'block' }}
                />
              ) : (
                <iframe
                  src={signedUrl}
                  style={{ width: '100%', height: '500px', border: 'none', display: 'block' }}
                  title={note?.title}
                />
              )
            ) : (
              <Center h="400px" flexDirection="column" gap={3}>
                <Icon as={FiFile} boxSize={12} color="whiteAlpha.300" />
                <Text color="whiteAlpha.400" fontSize="sm">Preview not available</Text>
              </Center>
            )}
          </Box>
        </ModalBody>

        <ModalFooter gap={3}>
          <Button variant="ghost" onClick={onClose} color="whiteAlpha.600">Close</Button>
          <Button
            leftIcon={<FiDownload />}
            isDisabled={!signedUrl}
            onClick={handleDownload}
            bg="brand.500"
            color="white"
            _hover={{ bg: 'brand.600' }}
          >
            Download
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  )
}
