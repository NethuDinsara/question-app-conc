import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;

public class Unit17Example2 {
    public static void main(String[] args) throws Exception {
        long ms = 2_500;
        System.out.println(TimeUnit.MILLISECONDS.toSeconds(ms));
        System.out.println(TimeUnit.MILLISECONDS.toNanos(ms));
        System.out.println(TimeUnit.NANOSECONDS.toMillis(999_999));
    }
}
