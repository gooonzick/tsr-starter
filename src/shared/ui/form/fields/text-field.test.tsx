import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { z } from 'zod'
import { useAppForm } from '@/shared/ui/form'

function Harness() {
  const form = useAppForm({ defaultValues: { title: '' } })
  return (
    <form>
      <form.AppField
        name="title"
        validators={{ onBlur: z.string().min(1, 'Required') }}
      >
        {(field) => <field.TextField label="Title" placeholder="Buy milk" />}
      </form.AppField>
    </form>
  )
}

describe('TextField', () => {
  it('renders the label and an associated input', () => {
    render(<Harness />)
    expect(screen.getByLabelText('Title')).toBeInTheDocument()
  })

  it('reflects typed input value', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    const input = screen.getByLabelText('Title')
    await user.type(input, 'hello')
    expect(input).toHaveValue('hello')
  })

  it('shows the validation error only after blur', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    const input = screen.getByLabelText('Title')
    expect(screen.queryByText('Required')).not.toBeInTheDocument()
    await user.click(input)
    await user.tab()
    expect(await screen.findByText('Required')).toBeInTheDocument()
  })
})
