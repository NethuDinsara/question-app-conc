import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;

public class Unit13Example2 {
    public static void main(String[] args) throws Exception {
        AtomicInteger n = new AtomicInteger(3);
        int before = n.getAndUpdate(x -> x * 2);
        int after = n.updateAndGet(x -> x + 1);
        System.out.println(before + " " + after + " " + n.get());
    }
}
