def solve(remaining, results):
    if remaining == 0:
        return results
    x = int(input().strip())
    nums = input().split()
    if len(nums) != x:
        results.append("-1")
    else:
        total = sum(map(lambda s: int(s) ** 4 if int(s) <= 0 else 0, nums))
        results.append(str(total))
    return solve(remaining - 1, results)


def main():
    n = int(input().strip())
    results = solve(n, [])
    print("\n".join(results))


if __name__ == "__main__":
    main()