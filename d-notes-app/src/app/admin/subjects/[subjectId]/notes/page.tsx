'use client'

import {
  Box, Button, Flex, Heading, HStack, Icon, IconButton, Input,
  Modal, ModalBody, ModalCloseButton, ModalContent, ModalFooter,
  ModalHeader, ModalOverlay, Select, Spinner, Table, TableContainer,
  Tbody, Td, Text, Textarea, Th, Thead, Tr, VStack, useDisclosure,
  useToast, Center, Badge,
} from '@chakra-ui/react'
import { useEffect, useState, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { FiArrowLeft, FiEdit2, FiFileText, FiImage, FiFile, FiPlus, FiTrash2, FiUpload } from 'react-icons/fi'

interface Note {
  id: string
  title: string
  description: string | null
  file_url: string
  file_type: string
  uploaded_at: string
  profiles: { email: string } | null
}

const fileTypeIcons: Record<string, React.ElementType> = {
  pdf: FiFileText,
  image: FiImage,
  doc: FiFile,
}

export default function AdminNotesPage() {
  const params = useParams()
  const subjectId = params.subjectId as string
  const [subject, setSubject] = useState<{ name: string } | null>(null)
  const [notes, setNotes] = useState<Note[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [editTarget, setEditTarget] = useState<Note | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Note | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [form, setForm] = useState({ title: '', description: '', file_type: 'pdf' })
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { isOpen: isUploadOpen, onOpen: onUploadOpen, onClose: onUploadClose } = useDisclosure()
  const { isOpen: isDeleteOpen, onOpen: onDeleteOpen, onClose: onDeleteClose } = useDisclosure()
  const toast = useToast()
  const router = useRouter()
  const supabase = createClient()

  async function fetchData() {
    const [subjectRes, notesRes] = await Promise.all([
      supabase.from('subjects').select('name').eq('id', subjectId).single(),
      supabase
        .from('notes')
        .select('id, title, description, file_url, file_type, uploaded_at, profiles(email)')
        .eq('subject_id', subjectId)
        .order('uploaded_at', { ascending: false }),
    ])
    setSubject(subjectRes.data)
    setNotes((notesRes.data ?? []) as any)
    setLoading(false)
  }

  useEffect(() => { fetchData() }, [subjectId])

  function openUpload() {
    setEditTarget(null)
    setFile(null)
    setForm({ title: '', description: '', file_type: 'pdf' })
    onUploadOpen()
  }

  function openEdit(note: Note) {
    setEditTarget(note)
    setFile(null)
    setForm({ title: note.title, description: note.description ?? '', file_type: note.file_type })
    onUploadOpen()
  }

  async function handleSubmit() {
    if (!form.title.trim()) return
    setSubmitting(true)

    const { data: { user } } = await supabase.auth.getUser()

    if (editTarget) {
      // If a new file was selected, upload it first
      let fileUrl = editTarget.file_url
      if (file) {
        const ext = file.name.split('.').pop()
        const path = `${subjectId}/${Date.now()}.${ext}`
        const { error: uploadError } = await supabase.storage.from('notes').upload(path, file, { upsert: true })
        if (uploadError) {
          toast({ title: 'File upload failed', description: uploadError.message, status: 'error', duration: 3000 })
          setSubmitting(false)
          return
        }
        fileUrl = path
      }

      const { error } = await supabase.from('notes').update({
        title: form.title.trim(),
        description: form.description.trim() || null,
        file_type: form.file_type,
        file_url: fileUrl,
      }).eq('id', editTarget.id)

      if (error) {
        toast({ title: 'Update failed', description: error.message, status: 'error', duration: 3000 })
      } else {
        toast({ title: 'Note updated!', status: 'success', duration: 2000, position: 'top-right' })
        onUploadClose()
        fetchData()
      }
    } else {
      if (!file) {
        toast({ title: 'Please select a file', status: 'warning', duration: 2000 })
        setSubmitting(false)
        return
      }
      const ext = file.name.split('.').pop()
      const path = `${subjectId}/${Date.now()}.${ext}`
      const { error: uploadError } = await supabase.storage.from('notes').upload(path, file)

      if (uploadError) {
        toast({ title: 'File upload failed', description: uploadError.message, status: 'error', duration: 3000 })
        setSubmitting(false)
        return
      }

      const { error } = await supabase.from('notes').insert({
        title: form.title.trim(),
        description: form.description.trim() || null,
        subject_id: subjectId,
        file_url: path,
        file_type: form.file_type,
        uploaded_by: user?.id,
      })

      if (error) {
        toast({ title: 'Save failed', description: error.message, status: 'error', duration: 3000 })
      } else {
        toast({ title: 'Note uploaded!', status: 'success', duration: 2000, position: 'top-right' })
        onUploadClose()
        fetchData()
      }
    }
    setSubmitting(false)
  }

  async function handleDelete() {
    if (!deleteTarget) return
    setSubmitting(true)

    // Delete from storage first
    await supabase.storage.from('notes').remove([deleteTarget.file_url])

    const { error } = await supabase.from('notes').delete().eq('id', deleteTarget.id)

    if (error) {
      toast({ title: 'Delete failed', description: error.message, status: 'error', duration: 3000 })
    } else {
      toast({ title: 'Note deleted', status: 'info', duration: 2000, position: 'top-right' })
      onDeleteClose()
      fetchData()
    }
    setSubmitting(false)
  }

  return (
    <VStack align="stretch" spacing={6} pt={{ base: 4, md: 0 }} px={{ base: 4, md: 0 }}>
      {/* Header */}
      <Flex align="center" justify="space-between" flexWrap="wrap" gap={3}>
        <HStack spacing={3}>
          <IconButton
            aria-label="Back to subjects"
            icon={<FiArrowLeft />}
            variant="ghost"
            onClick={() => router.push('/admin/subjects')}
            size="sm"
          />
          <Box>
            <Heading size="lg" fontWeight="800" letterSpacing="-0.5px">
              {subject?.name ?? 'Notes'}
            </Heading>
            <Text color="whiteAlpha.500" fontSize="sm" mt={0.5}>Manage notes for this subject</Text>
          </Box>
        </HStack>
        <Button leftIcon={<FiPlus />} onClick={openUpload} size="sm">
          Upload Note
        </Button>
      </Flex>

      {/* Notes table */}
      {loading ? (
        <Center py={16}><Spinner size="xl" color="brand.400" thickness="3px" /></Center>
      ) : notes.length === 0 ? (
        <Center py={16} flexDirection="column" gap={4}>
          <Icon as={FiFileText} boxSize={12} color="whiteAlpha.200" />
          <Text color="whiteAlpha.400">No notes yet. Click "Upload Note" to add one.</Text>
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
                  <Th isNumeric>Actions</Th>
                </Tr>
              </Thead>
              <Tbody>
                {notes.map(note => {
                  const NoteIcon = fileTypeIcons[note.file_type] ?? FiFile
                  return (
                    <Tr key={note.id}>
                      <Td>
                        <HStack spacing={2}>
                          <Icon as={NoteIcon} color="brand.400" boxSize={4} flexShrink={0} />
                          <Text fontWeight="600" noOfLines={1}>{note.title}</Text>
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
                        {new Date(note.uploaded_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </Td>
                      <Td isNumeric>
                        <HStack justify="flex-end" spacing={1}>
                          <IconButton aria-label="Edit note" icon={<FiEdit2 />} size="sm" variant="ghost" color="whiteAlpha.500" _hover={{ color: 'brand.300', bg: 'whiteAlpha.100' }} onClick={() => openEdit(note)} />
                          <IconButton aria-label="Delete note" icon={<FiTrash2 />} size="sm" variant="ghost" color="whiteAlpha.500" _hover={{ color: 'red.300', bg: 'red.900' }} onClick={() => { setDeleteTarget(note); onDeleteOpen() }} />
                        </HStack>
                      </Td>
                    </Tr>
                  )
                })}
              </Tbody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {/* Upload / Edit Modal */}
      <Modal isOpen={isUploadOpen} onClose={onUploadClose} size="md">
        <ModalOverlay backdropFilter="blur(4px)" />
        <ModalContent>
          <ModalHeader>{editTarget ? 'Edit Note' : 'Upload Note'}</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <VStack spacing={4}>
              <Box w="full">
                <Text fontSize="sm" color="whiteAlpha.700" mb={1}>Title *</Text>
                <Input placeholder="e.g. Week 1 Lecture Notes" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} autoFocus />
              </Box>
              <Box w="full">
                <Text fontSize="sm" color="whiteAlpha.700" mb={1}>Description (optional)</Text>
                <Textarea placeholder="Brief description..." value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={2} resize="none" />
              </Box>
              <Box w="full">
                <Text fontSize="sm" color="whiteAlpha.700" mb={1}>File Type *</Text>
                <Select value={form.file_type} onChange={e => setForm(f => ({ ...f, file_type: e.target.value }))} bg="whiteAlpha.50" borderColor="whiteAlpha.200">
                  <option value="pdf">PDF</option>
                  <option value="image">Image</option>
                  <option value="doc">Document</option>
                </Select>
              </Box>
              <Box w="full">
                <Text fontSize="sm" color="whiteAlpha.700" mb={1}>{editTarget ? 'Replace File (optional)' : 'File *'}</Text>
                <input
                  ref={fileInputRef}
                  type="file"
                  style={{ display: 'none' }}
                  accept=".pdf,.png,.jpg,.jpeg,.gif,.webp,.doc,.docx,.ppt,.pptx"
                  onChange={e => setFile(e.target.files?.[0] ?? null)}
                />
                <Button
                  leftIcon={<FiUpload />}
                  variant="ghost"
                  border="1px dashed"
                  borderColor="whiteAlpha.300"
                  w="full"
                  h={12}
                  color="whiteAlpha.600"
                  _hover={{ borderColor: 'brand.400', color: 'brand.300', bg: 'brand.900' }}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {file ? file.name : 'Click to select file'}
                </Button>
              </Box>
            </VStack>
          </ModalBody>
          <ModalFooter gap={3}>
            <Button variant="ghost" onClick={onUploadClose} color="whiteAlpha.600">Cancel</Button>
            <Button isLoading={submitting} isDisabled={!form.title.trim()} onClick={handleSubmit}>
              {editTarget ? 'Save Changes' : 'Upload'}
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Delete Confirmation */}
      <Modal isOpen={isDeleteOpen} onClose={onDeleteClose} size="sm">
        <ModalOverlay backdropFilter="blur(4px)" />
        <ModalContent>
          <ModalHeader>Delete Note?</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Text color="whiteAlpha.700">
              This will permanently delete <strong>&ldquo;{deleteTarget?.title}&rdquo;</strong> from storage and the database.
            </Text>
          </ModalBody>
          <ModalFooter gap={3}>
            <Button variant="ghost" onClick={onDeleteClose} color="whiteAlpha.600">Cancel</Button>
            <Button colorScheme="red" isLoading={submitting} onClick={handleDelete}>Delete</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </VStack>
  )
}
