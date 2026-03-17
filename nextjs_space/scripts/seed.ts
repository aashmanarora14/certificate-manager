import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Starting seed...')

  // Create test admin user
  const hashedPassword = await bcrypt.hash('johndoe123', 10)
  const adminUser = await prisma.user.upsert({
    where: { email: 'john@doe.com' },
    update: { role: 'admin' },
    create: {
      email: 'john@doe.com',
      password: hashedPassword,
      name: 'John Doe',
      role: 'admin',
    },
  })

  console.log('Created admin user:', adminUser.email)

  // Create test certificates
  const today = new Date()
  const certificates = [
    {
      certificateName: 'ISO 27001:2022',
      clientName: 'Acme Corporation',
      certificateNumber: 'ISO-27001-2024-001',
      issueDate: new Date('2024-01-15'),
      expiryDate: new Date(today.getTime() + 180 * 24 * 60 * 60 * 1000),
      issuingAuthority: 'ISO International',
      createdBy: adminUser.id,
      recipients: [
        { email: 'compliance@acmecorp.com' },
        { email: 'security@acmecorp.com' },
      ],
    },
    {
      certificateName: 'SOC 2 Type II',
      clientName: 'TechStart Solutions',
      certificateNumber: 'SOC2-2024-789',
      issueDate: new Date('2024-02-01'),
      expiryDate: new Date(today.getTime() + 25 * 24 * 60 * 60 * 1000),
      issuingAuthority: 'AICPA',
      createdBy: adminUser.id,
      recipients: [
        { email: 'it@techstart.com' },
      ],
    },
    {
      certificateName: 'PCI DSS Compliance',
      clientName: 'PaymentPro Inc',
      certificateNumber: 'PCI-2023-456',
      issueDate: new Date('2023-03-10'),
      expiryDate: new Date(today.getTime() - 10 * 24 * 60 * 60 * 1000),
      issuingAuthority: 'PCI Security Standards Council',
      createdBy: adminUser.id,
      recipients: [
        { email: 'payments@paymentpro.com' },
        { email: 'compliance@paymentpro.com' },
      ],
    },
    {
      certificateName: 'GDPR Certification',
      clientName: 'DataSafe Ltd',
      certificateNumber: 'GDPR-2024-123',
      issueDate: new Date('2024-01-20'),
      expiryDate: new Date(today.getTime() + 90 * 24 * 60 * 60 * 1000),
      issuingAuthority: 'EU Data Protection Board',
      createdBy: adminUser.id,
      recipients: [
        { email: 'dpo@datasafe.eu' },
      ],
    },
    {
      certificateName: 'HIPAA Compliance',
      clientName: 'HealthCare Systems',
      certificateNumber: 'HIPAA-2024-567',
      issueDate: new Date('2024-02-15'),
      expiryDate: new Date(today.getTime() + 20 * 24 * 60 * 60 * 1000),
      issuingAuthority: 'HHS Office for Civil Rights',
      createdBy: adminUser.id,
      recipients: [
        { email: 'compliance@healthcare.com' },
        { email: 'privacy@healthcare.com' },
      ],
    },
  ]

  // Check if certificates already exist
  const existingCerts = await prisma.certificate.findMany({
    where: { createdBy: adminUser.id },
  })

  if (existingCerts.length > 0) {
    console.log('Certificates already exist, skipping seed...')
  } else {
    for (const cert of certificates) {
      const certificate = await prisma.certificate.create({
        data: {
          certificateName: cert.certificateName,
          clientName: cert.clientName,
          certificateNumber: cert.certificateNumber,
          issueDate: cert.issueDate,
          expiryDate: cert.expiryDate,
          issuingAuthority: cert.issuingAuthority,
          createdBy: cert.createdBy,
          recipients: {
            create: cert.recipients,
          },
        },
      })
      console.log(`Created certificate: ${certificate.certificateName}`)
    }
  }

  console.log('Seed completed successfully!')
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
