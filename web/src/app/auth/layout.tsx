import { ReactNode } from "react"

type Props = { children: ReactNode }

function layout({ children }: Props) {
    return (
        <section>{children}</section>
    )
}

export default layout