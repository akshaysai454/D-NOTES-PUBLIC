'use client'

import {
  Box, Button, Flex, Heading, HStack, Icon, IconButton, Input,
  Modal, ModalBody, ModalCloseButton, ModalContent, ModalFooter,
  ModalHeader, ModalOverlay, SimpleGrid, Spinner, Text, Textarea,
  VStack, useDisclosure, useToast, Center, Badge,
} from '@chakra-ui/react'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { FiPlus, FiEdit2, FiTrash2, FiFolder, FiArrowRight } from 'react-icons/fi'

interface Subject {
  id: string
  name: string
  description: string | null
  created_at: string
}

export default function SubjectsPage() {
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [editTarget, setEditTarget] = useState<Subject | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Subject | null>(null)
  const [form, setForm] = useState({ name: '', description: '' })
  const { isOpen: isCreateOpen, onOpen: onCreateOpen, onClose: onCreateClose } = useDisclosure()
  const { isOpen: isDeleteOpen, onOpen: onDeleteOpen, onClose: onDeleteClose } = useDisclosure()
  const toast = useToast()
  const router = useRouter()
  const supabase = createClient()

  async function fetchSubjects() {
    const { data, error } = await supabase
      .from('subjects')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      toast({ title: 'Failed to load subjects', status: 'error', duration: 3000 })
    } else {
      setSubjects(data ?? [])
    }
    setLoading(false)
  }

  useEffect(() => { fetchSubjects() }, [])

  function openCreate() {
    setEditTarget(null)
    setForm({ name: '', description: '' })
    onCreateOpen()
  }

  function openEdit(subject: Subject) {
    setEditTarget(subject)
    setForm({ name: subject.name, description: subject.description ?? '' })
    onCreateOpen()
  }

  async function handleSubmit() {
    if (!form.name.trim()) return
    setSubmitting(true)

    if (editTarget) {
      const { error } = await supabase
        .from('subjects')
        .update({ name: form.name.trim(), description: form.description.trim() || null })
        .eq('id', editTarget.id)

      if (error) {
        toast({ title: 'Update failed', description: error.message, status: 'error', duration: 3000, isClosable: true })
      } else {
        toast({ title: 'Subject updated!', status: 'success', duration: 2000, position: 'top-right' })
        onCreateClose()
        fetchSubjects()
      }
    } else {
      const { data: { user } } = await supabase.auth.getUser()
      const { error } = await supabase
        .from('subjects')
        .insert({ name: form.name.trim(), description: form.description.trim() || null, created_by: user?.id })

      if (error) {
        toast({ title: 'Create failed', description: error.message, status: 'error', duration: 3000, isClosable: true })
      } else {
        toast({ title: 'Subject created!', status: 'success', duration: 2000, position: 'top-right' })
        onCreateClose()
        fetchSubjects()
      }
    }
    setSubmitting(false)
  }

  function confirmDelete(subject: Subject) {
    setDeleteTarget(subject)
    onDeleteOpen()
  }

  async function handleDelete() {
    if (!deleteTarget) return
    setSubmitting(true)

    const { error } = await supabase.from('subjects').delete().eq('id', deleteTarget.id)

    if (error) {
      toast({ title: 'Delete failed', description: error.message, status: 'error', duration: 3000, isClosable: true })
    } else {
      toast({ title: 'Subject deleted', status: 'info', duration: 2000, position: 'top-right' })
      onDeleteClose()
      fetchSubjects()
    }
    setSubmitting(false)
  }

  return (
    <VStack align="stretch" spacing={6} pt={{ base: 4, md: 0 }} px={{ base: 4, md: 0 }}>
      {/* Header */}
      <Flex align="center" justify="space-between" flexWrap="wrap" gap={3}>
        <Box>
          <Heading size="lg" fontWeight="800" letterSpacing="-0.5px">Subjects</Heading>
          <Text color="whiteAlpha.500" fontSize="sm" mt={1}>Manage your class subjects</Text>
        </Box>
        <Button leftIcon={<FiPlus />} onClick={openCreate} size="sm">
          New Subject
        </Button>
      </Flex>

      {/* Subject grid */}
      {loading ? (
        <Center py={16}><Spinner size="xl" color="brand.400" thickness="3px" /></Center>
      ) : subjects.length === 0 ? (
        <Center py={16} flexDirection="column" gap={4}>
          <Icon as={FiFolder} boxSize={12} color="whiteAlpha.200" />
          <Text color="whiteAlpha.400">No subjects yet. Click "New Subject" to create one.</Text>
        </Center>
      ) : (
        <SimpleGrid columns={{ base: 1, sm: 2, lg: 3 }} spacing={4}>
          {subjects.map(subject => (
            <Box
              key={subject.id}
              bg="surface.800" border="1px solid" borderColor="whiteAlpha.100"
              borderRadius="xl" p={5} position="relative" overflow="hidden"
              transition="all 0.2s"
              _hover={{ borderColor: 'brand.400' }}
            >
              <Flex justify="space-between" align="flex-start" mb={3}>
                <Flex w={10} h={10} borderRadius="lg" bg="brand.900" align="center" justify="center">
                  <Icon as={FiFolder} color="brand.300" boxSize={4} />
                </Flex>
                <HStack spacing={1}>
                  <IconButton
                    aria-label="Edit subject"
                    icon={<FiEdit2 />}
                    size="sm" variant="ghost"
                    color="whiteAlpha.500"
                    _hover={{ color: 'brand.300', bg: 'whiteAlpha.100' }}
                    onClick={() => openEdit(subject)}
                  />
                  <IconButton
                    aria-label="Delete subject"
                    icon={<FiTrash2 />}
                    size="sm" variant="ghost"
                    color="whiteAlpha.500"
                    _hover={{ color: 'red.300', bg: 'red.900' }}
                    onClick={() => confirmDelete(subject)}
                  />
                </HStack>
              </Flex>

              <Heading size="sm" fontWeight="700" mb={1} noOfLines={1}>{subject.name}</Heading>
              {subject.description && (
                <Text fontSize="xs" color="whiteAlpha.500" noOfLines={2} mb={3}>{subject.description}</Text>
              )}

              <Button
                mt={3} size="xs" variant="ghost"
                rightIcon={<FiArrowRight />}
                color="brand.400"
                _hover={{ bg: 'brand.900' }}
                onClick={() => router.push(`/admin/subjects/${subject.id}/notes`)}
              >
                Manage Notes
              </Button>
            </Box>
          ))}
        </SimpleGrid>
      )}

      {/* Create / Edit Modal */}
      <Modal isOpen={isCreateOpen} onClose={onCreateClose} size="md">
        <ModalOverlay backdropFilter="blur(4px)" />
        <ModalContent>
          <ModalHeader>{editTarget ? 'Edit Subject' : 'New Subject'}</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <VStack spacing={4}>
              <Box w="full">
                <Text fontSize="sm" color="whiteAlpha.700" mb={1}>Subject Name *</Text>
                <Input
                  placeholder="e.g. Mathematics"
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  autoFocus
                />
              </Box>
              <Box w="full">
                <Text fontSize="sm" color="whiteAlpha.700" mb={1}>Description (optional)</Text>
                <Textarea
                  placeholder="Brief description of the subject..."
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  rows={3}
                  resize="none"
                />
              </Box>
            </VStack>
          </ModalBody>
          <ModalFooter gap={3}>
            <Button variant="ghost" onClick={onCreateClose} color="whiteAlpha.600">Cancel</Button>
            <Button
              isLoading={submitting}
              isDisabled={!form.name.trim()}
              onClick={handleSubmit}
            >
              {editTarget ? 'Save Changes' : 'Create Subject'}
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={isDeleteOpen} onClose={onDeleteClose} size="sm">
        <ModalOverlay backdropFilter="blur(4px)" />
        <ModalContent>
          <ModalHeader>Delete Subject?</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Text color="whiteAlpha.700">
              Are you sure you want to delete <strong>&ldquo;{deleteTarget?.name}&rdquo;</strong>?
              All associated notes will also be deleted.
            </Text>
          </ModalBody>
          <ModalFooter gap={3}>
            <Button variant="ghost" onClick={onDeleteClose} color="whiteAlpha.600">Cancel</Button>
            <Button
              colorScheme="red"
              isLoading={submitting}
              onClick={handleDelete}
            >
              Delete
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </VStack>
  )
}
