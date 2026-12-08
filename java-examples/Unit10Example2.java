import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;

public class Unit10Example2 {
    public static void main(String[] args) throws Exception {
        Exchanger<String> ex = new Exchanger<>();
        try {
            ex.exchange("hello", 20, TimeUnit.MILLISECONDS);
            throw new AssertionError("No partner exists");
        } catch (TimeoutException expected) {
            System.out.println("No partner before timeout");
        }
    }
}
