/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
        "./pages/**/*.{js,ts,jsx,tsx}",
        "./components/**/*.{js,ts,jsx,tsx}",
        "./contexts/**/*.{js,ts,jsx,tsx}",
        "./*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                cream: {
                    DEFAULT: '#FFFBF5',
                    50: '#FDF8F0',
                },
                navy: {
                    DEFAULT: '#0A192F',
                    900: '#050E1A',
                    600: '#233554',
                },
                primary: {
                    DEFAULT: '#D95D39',
                },
            },
            fontFamily: {
                display: ['"Noto Sans SC"', 'sans-serif'],
            },
        },
    },
    plugins: [],
}
