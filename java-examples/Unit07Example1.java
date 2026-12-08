import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;

public class Unit07Example1 {
    public static void main(String[] args) throws Exception {
        CountDownLatch latch = new CountDownLatch(2);
        System.out.println(latch.getCount());
        latch.countDown();
        System.out.println(latch.getCount());
        latch.countDown();
        latch.await();
        latch.countDown(); // count cannot go below zero
        System.out.println(latch.getCount());
    }
}
