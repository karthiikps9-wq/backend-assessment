// Problem 4: Three ways to sum to n

/**
 * Method 1: Mathematical Formula (Arithmetic Progression)
 * Complexity: Time O(1) | Space O(1)
 * Explanation: This is the most efficient solution. It uses the formula (n * (n + 1)) / 2.
 * Regardless of how large 'n' is, the calculation takes the same amount of time.
 */
function sum_to_n_a(n: number): number {
	return (n * (n + 1)) / 2;
}

/**
 * Method 2: Iterative Solution (For Loop)
 * Complexity: Time O(n) | Space O(1)
 * Explanation: We use a simple loop to accumulate the sum. The time taken increases linearly
 * with the size of 'n', making it O(n). Space complexity is constant as we only use one variable 'sum'.
 */
function sum_to_n_b(n: number): number {
	let sum = 0;
	for (let i = 1; i <= n; i++) {
		sum += i;
	}
	return sum;
}

/**
 * Method 3: Recursive Solution
 * Complexity: Time O(n) | Space O(n)
 * Explanation: The function calls itself 'n' times. While elegant, this is the least efficient
 * approach for large numbers because every function call adds a frame to the call stack,
 * leading to O(n) space complexity and potential stack overflow errors for very large inputs.
 */
function sum_to_n_c(n: number): number {
	if (n <= 1) {
		return n;
	}
	return n + sum_to_n_c(n - 1);
}