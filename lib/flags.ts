export function shouldDowngradeTerm(isApproved: boolean, flagCount: number): boolean {
    return isApproved && flagCount >= 3
}
