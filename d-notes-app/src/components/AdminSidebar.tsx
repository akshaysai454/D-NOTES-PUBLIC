'use client'

import {
  Box, Flex, Icon, Text, VStack, HStack, IconButton,
  Drawer, DrawerBody, DrawerHeader, DrawerOverlay, DrawerContent, DrawerCloseButton,
  useDisclosure, useBreakpointValue, Button, Divider, Avatar, Badge,
} from '@chakra-ui/react'
import { useRouter, usePathname } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import {
  FiBookOpen, FiGrid, FiFolder, FiClock, FiLogOut, FiMenu,
} from 'react-icons/fi'

const navItems = [
  { label: 'Dashboard',  href: '/admin/dashboard', icon: FiGrid    },
  { label: 'Subjects',   href: '/admin/subjects',  icon: FiFolder  },
  { label: 'Activity',   href: '/admin/activity',  icon: FiClock   },
]

function SidebarContent({ onClose }: { onClose?: () => void }) {
  const router = useRouter()
  const pathname = usePathname()
  const supabase = createClient()

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/')
  }

  return (
    <Flex direction="column" h="full" py={6} px={4}>
      {/* Logo */}
      <HStack spacing={3} px={2} mb={8}>
        <Flex w={9} h={9} borderRadius="lg" bg="brand.500" align="center" justify="center" boxShadow="0 0 12px rgba(124,58,237,0.5)">
          <Icon as={FiBookOpen} boxSize={4} color="white" />
        </Flex>
        <Text fontWeight="800" fontSize="lg" letterSpacing="-0.5px">D-Notes</Text>
        <Badge colorScheme="brand" variant="subtle" fontSize="2xs" borderRadius="full" ml={-1}>Admin</Badge>
      </HStack>

      {/* Nav items */}
      <VStack spacing={1} align="stretch" flex={1}>
        {navItems.map(item => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
          return (
            <Button
              key={item.href}
              leftIcon={<Icon as={item.icon} />}
              variant="ghost"
              justifyContent="flex-start"
              bg={isActive ? 'brand.500' : 'transparent'}
              color={isActive ? 'white' : 'whiteAlpha.700'}
              _hover={{ bg: isActive ? 'brand.600' : 'whiteAlpha.100', color: 'white' }}
              fontWeight={isActive ? '600' : '400'}
              borderRadius="lg"
              h={10}
              onClick={() => { router.push(item.href); onClose?.() }}
              transition="all 0.15s"
            >
              {item.label}
            </Button>
          )
        })}
      </VStack>

      <Divider borderColor="whiteAlpha.100" mb={4} />

      {/* Logout */}
      <Button
        leftIcon={<Icon as={FiLogOut} />}
        variant="ghost"
        justifyContent="flex-start"
        color="whiteAlpha.500"
        _hover={{ bg: 'red.900', color: 'red.300' }}
        borderRadius="lg"
        h={10}
        onClick={handleLogout}
        transition="all 0.15s"
      >
        Sign Out
      </Button>
    </Flex>
  )
}

export function AdminSidebar() {
  const { isOpen, onOpen, onClose } = useDisclosure()
  const isMobile = useBreakpointValue({ base: true, md: false })

  if (isMobile) {
    return (
      <>
        <Flex
          as="header" h={16} px={4} align="center" justify="space-between"
          bg="surface.800" borderBottom="1px solid" borderColor="whiteAlpha.100"
          position="sticky" top={0} zIndex={10}
        >
          <HStack spacing={3}>
            <Flex w={8} h={8} borderRadius="lg" bg="brand.500" align="center" justify="center">
              <Icon as={FiBookOpen} boxSize={4} color="white" />
            </Flex>
            <Text fontWeight="800" fontSize="md">D-Notes</Text>
          </HStack>
          <IconButton aria-label="Open menu" icon={<FiMenu />} variant="ghost" onClick={onOpen} />
        </Flex>

        <Drawer isOpen={isOpen} placement="left" onClose={onClose} size="xs">
          <DrawerOverlay backdropFilter="blur(4px)" />
          <DrawerContent bg="surface.800" borderRight="1px solid" borderColor="whiteAlpha.100">
            <DrawerCloseButton color="whiteAlpha.700" />
            <DrawerHeader borderBottom="1px solid" borderColor="whiteAlpha.100" py={4}>
              <Text fontWeight="800">D-Notes Admin</Text>
            </DrawerHeader>
            <DrawerBody p={0}>
              <SidebarContent onClose={onClose} />
            </DrawerBody>
          </DrawerContent>
        </Drawer>
      </>
    )
  }

  return (
    <Box
      w="240px" minH="100vh" flexShrink={0}
      bg="surface.800" borderRight="1px solid" borderColor="whiteAlpha.100"
      position="sticky" top={0} h="100vh" overflowY="auto"
    >
      <SidebarContent />
    </Box>
  )
}
