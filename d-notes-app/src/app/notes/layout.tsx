'use client'

import {
  Box, Flex, HStack, Icon, Text, Button, useBreakpointValue,
  Drawer, DrawerBody, DrawerContent, DrawerOverlay, DrawerCloseButton,
  DrawerHeader, IconButton, useDisclosure,
} from '@chakra-ui/react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { FiBookOpen, FiLogOut, FiMenu } from 'react-icons/fi'

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const supabase = createClient()
  const { isOpen, onOpen, onClose } = useDisclosure()
  const isMobile = useBreakpointValue({ base: true, md: false })

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/')
  }

  return (
    <Box minH="100vh" bg="surface.900">
      {/* Top navigation bar */}
      <Flex
        as="header" h={16} px={{ base: 4, md: 8 }}
        align="center" justify="space-between"
        bg="surface.800" borderBottom="1px solid" borderColor="whiteAlpha.100"
        position="sticky" top={0} zIndex={10}
        backdropFilter="blur(10px)"
      >
        <HStack spacing={3}>
          <Flex w={9} h={9} borderRadius="lg" bg="brand.500" align="center" justify="center" boxShadow="0 0 12px rgba(124,58,237,0.4)">
            <Icon as={FiBookOpen} boxSize={4} color="white" />
          </Flex>
          <Text fontWeight="800" fontSize="lg" letterSpacing="-0.5px">D-Notes</Text>
        </HStack>

        <Button
          leftIcon={<FiLogOut />}
          variant="ghost"
          size="sm"
          color="whiteAlpha.500"
          _hover={{ color: 'red.300', bg: 'red.900' }}
          onClick={handleLogout}
        >
          {isMobile ? '' : 'Sign Out'}
        </Button>
      </Flex>

      {/* Page content */}
      <Box maxW="1200px" mx="auto" px={{ base: 4, md: 8 }} py={8}>
        {children}
      </Box>
    </Box>
  )
}
