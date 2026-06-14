import { Flex } from '@chakra-ui/react'
import { AdminSidebar } from '@/components/AdminSidebar'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Flex minH="100vh" bg="surface.900">
      <AdminSidebar />
      <Flex direction="column" flex={1} minW={0} p={{ base: 0, md: 6 }}>
        {children}
      </Flex>
    </Flex>
  )
}
