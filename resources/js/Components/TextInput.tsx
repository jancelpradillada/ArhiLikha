import {
    forwardRef,
    InputHTMLAttributes,
    useEffect,
    useImperativeHandle,
    useRef,
} from 'react';

export default forwardRef(function TextInput(
    {
        type = 'text',
        className = '',
        isFocused = false,
        ...props
    }: InputHTMLAttributes<HTMLInputElement> & { isFocused?: boolean },
    ref,
) {
    const localRef = useRef<HTMLInputElement>(null);

    useImperativeHandle(ref, () => ({
        focus: () => localRef.current?.focus(),
    }));

    useEffect(() => {
        if (isFocused) {
            localRef.current?.focus();
        }
    }, [isFocused]);

    return (
        <input
            {...props}
            type={type}
            className={
                'w-full bg-[#FFFFFF] border border-[#D8D3C8] rounded-xl px-4 py-3 text-[#17171A] placeholder-[#858179] focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/15 dark:bg-[#151518] dark:border-[#303036] dark:text-[#F8F7F2] dark:placeholder-[#77746D] dark:focus:border-[#D4AF5A] dark:focus:ring-2 dark:focus:ring-[#D4AF5A]/15 transition-all ' +
                className
            }
            ref={localRef}
        />
    );
});
