import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;

public class Unit01Example1 {
    public static void main(String[] args) throws Exception {
        Thread worker = new Thread(() -> {
            System.out.println("work: " + Thread.currentThread().getName());
        }, "worker");
        System.out.println(worker.getState());
        worker.start();
        worker.join();
        System.out.println(worker.getState());
    }
}
