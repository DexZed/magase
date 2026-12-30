import { ReactNode } from "react"

type Props = { children: ReactNode }

function layout({ children }: Props) {
    return (
        <section className="min-h-screen">{children}</section>
    )
}

export default layout